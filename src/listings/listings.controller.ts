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
import { ListingsService } from './listings.service';
import { CreateListingDto } from './dto/create-listing.dto';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  // Create listing - requires authentication
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createListingDto: CreateListingDto, @Request() req) {
    // Log for debugging
    console.log('Authenticated user:', req.user);
    console.log('Request body:', createListingDto);
    
    // Don't use ownerId from body, use the authenticated user's ID
    const { ownerId, ...listingData } = createListingDto;
    
    return this.listingsService.create({
      ...listingData,
      ownerId: req.user.id  // This comes from the JWT token
    });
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