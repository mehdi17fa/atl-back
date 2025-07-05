import { 
  Controller, 
  Post, 
  Body, 
  UseGuards, 
  Request,
  Get,
  Param,
  ParseIntPipe
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ListingsService } from './listings.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { Role } from 'src/common/enums/roles.enum';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  // Create listing - requires authentication AND owner role
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Owner)
  @Post()
  create(@Body() createListingDto: CreateListingDto, @Request() req) {
    console.log('User creating listing:', req.user);
    
    const listingDataToCreate = {
      title: createListingDto.title,
      description: createListingDto.description,
      pricePerNight: createListingDto.pricePerNight,
      location: createListingDto.location,
      maxGuests: createListingDto.maxGuests,
      bedrooms: createListingDto.bedrooms,
      bathrooms: createListingDto.bathrooms,
      amenities: createListingDto.amenities,
      images: createListingDto.images || [],
      ownerId: req.user.id
    };
    
    return this.listingsService.create(listingDataToCreate);
  }

  // Get all listings - public, no auth required
  @Get()
  findAll() {
    return this.listingsService.findAll();
  }

  // Get single listing - public, no auth required
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.listingsService.findOne(id);
  }
}