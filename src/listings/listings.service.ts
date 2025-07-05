import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { Listing } from '@prisma/client';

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

  async findAll(): Promise<Listing[]> {
    return this.prisma.listing.findMany({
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

  async findOne(id: number): Promise<Listing> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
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

    if (!listing) {
      throw new NotFoundException(`Listing with ID ${id} not found`);
    }

    return listing;
  }
}