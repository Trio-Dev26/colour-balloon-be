import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { PriceUsd } from '../../../billing/pricing';

/** "Sell this module to teachers" (Plans & Payment R7, R8). */
export class UpdateModuleSellingDto {
  @ApiProperty({
    description: 'true = on sale to teachers (Published modules only)',
  })
  @IsBoolean()
  forSale: boolean;

  @PriceUsd(false)
  @IsOptional()
  priceUsd?: number;
}
