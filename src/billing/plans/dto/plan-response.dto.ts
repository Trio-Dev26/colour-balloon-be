import { ApiProperty } from '@nestjs/swagger';
import { PlanAudience, PlanType } from '../../../../generated/prisma/enums';

export class PlanResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: PlanAudience, enumName: 'PlanAudience' })
  audience: PlanAudience;

  @ApiProperty({ enum: PlanType, enumName: 'PlanType' })
  type: PlanType;

  @ApiProperty()
  nameEn: string;

  @ApiProperty()
  nameMy: string;

  @ApiProperty({ type: String, nullable: true })
  descriptionEn: string | null;

  @ApiProperty({ type: String, nullable: true })
  descriptionMy: string | null;

  @ApiProperty({ example: 90 })
  durationDays: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 13,
    description: 'USD dollars; null for Free plans',
  })
  priceUsd: number | null;

  @ApiProperty({ example: 2, description: "Position in its audience's list" })
  sequence: number;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
