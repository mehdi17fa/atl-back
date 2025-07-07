import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { Listing, Prisma } from '@prisma/client';

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async create(createListingDto: CreateListingDto): Promise<Listing> {

    // Verify that the owner exists
    const owner = await this.prisma.user.findUnique({
      where: { id: createListingDto.ownerId }
    });

    if (!owner) {
      throw new NotFoundException(`User with ID ${createListingDto.ownerId} not found`);
    }

    return this.prisma.listing.create({
      data: {
        title: createListingDto.title,
        description: createListingDto.description,
        pricePerNight: createListingDto.pricePerNight,
        location: createListingDto.location,
        // ADD ALL THE MISSING FIELDS HERE!
        maxGuests: createListingDto.maxGuests || 2,
        bedrooms: createListingDto.bedrooms || 1,
        bathrooms: createListingDto.bathrooms || 1,
        amenities: createListingDto.amenities || [],
        images: createListingDto.images || [], // THIS WAS MISSING!
        isActive: createListingDto.isActive ?? true,
        owner: {
          connect: { id: createListingDto.ownerId }
        }
      },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      }
    });
  }

   // Search by location with optional filters
  async searchByLocation(location: string, filters?: any) {
    if (!location || location.trim() === '') {
      throw new BadRequestException('Location is required for search');
    }

    const {
      minPrice,
      maxPrice,
      guests,
      bedrooms,
      bathrooms,
      amenities,
      sortBy = 'price',
      sortOrder = 'asc'
    } = filters;

    const whereConditions: Prisma.ListingWhereInput = {
      isActive: true,
      location: {
        contains: location.trim(),
        mode: 'insensitive'
      }
    };

    // Add price range filter
    if (minPrice || maxPrice) {
      whereConditions.pricePerNight = {};
      if (minPrice) whereConditions.pricePerNight.gte = parseFloat(minPrice);
      if (maxPrice) whereConditions.pricePerNight.lte = parseFloat(maxPrice);
    }

    // Add guest capacity filter
    if (guests) {
      whereConditions.maxGuests = { gte: parseInt(guests) };
    }

    // Add bedrooms filter
    if (bedrooms) {
      whereConditions.bedrooms = { gte: parseInt(bedrooms) };
    }

    // Add bathrooms filter
    if (bathrooms) {
      whereConditions.bathrooms = { gte: parseInt(bathrooms) };
    }

    // Add amenities filter
    if (amenities) {
      const amenityList = Array.isArray(amenities) ? amenities : [amenities];
      whereConditions.AND = amenityList.map(amenity => ({
        amenities: { has: amenity }
      }));
    }

    // Determine sorting
    let orderBy: any = {};
    switch (sortBy) {
      case 'price':
        orderBy = { pricePerNight: sortOrder };
        break;
      case 'price-high':
        orderBy = { pricePerNight: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'guests':
        orderBy = { maxGuests: sortOrder };
        break;
      default:
        orderBy = { pricePerNight: 'asc' };
    }

    const listings = await this.prisma.listing.findMany({
      where: whereConditions,
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy,
    });

    // Return with search metadata
    return {
      location: location.trim(),
      totalResults: listings.length,
      listings: listings.map(listing => ({
        ...listing,
        pricePerNight: listing.pricePerNight.toString(),
        thumbnail: listing.images.length > 0 ? listing.images[0] : null,
        imageCount: listing.images.length,
        images: [] // Don't send all images in search results
      }))
    };
  }

  // Get all unique locations for autocomplete/dropdown
  async getLocations(searchTerm?: string) {
    const where: Prisma.ListingWhereInput = {
      isActive: true,
    };

    if (searchTerm && searchTerm.trim() !== '') {
      where.location = {
        contains: searchTerm.trim(),
        mode: 'insensitive'
      };
    }

    const locations = await this.prisma.listing.findMany({
      where,
      select: {
        location: true,
      },
      distinct: ['location'],
      orderBy: {
        location: 'asc'
      }
    });

    // Return unique locations with listing count
    const locationCounts = await this.prisma.listing.groupBy({
      by: ['location'],
      where,
      _count: true,
    });

    return locationCounts.map(loc => ({
      location: loc.location,
      listingCount: loc._count
    }));
  }

  async findOne(id: number): Promise<any> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException(`Listing with ID ${id} not found`);
    }

    return {
      ...listing,
      pricePerNight: listing.pricePerNight.toString(),
      primaryImage: listing.images.length > 0 ? listing.images[0] : null,
      totalImages: listing.images.length,
    };
  }

  // Get listing for editing (only for owner)
  async findOneForEdit(id: number, userId: number): Promise<any> {
    const listing = await this.prisma.listing.findUnique({
      where: { 
        id,
        ownerId: userId 
      },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException(`Listing not found or you don't have permission to edit it`);
    }

    return {
      ...listing,
      pricePerNight: listing.pricePerNight.toString(),
    };
  }
}