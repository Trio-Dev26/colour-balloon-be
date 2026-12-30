import { ApiProperty } from '@nestjs/swagger';
import { ModuleStatus } from '../../../../generated/prisma/enums';
import { TaxonomyResponseDto } from '../../../catalog/dto/taxonomy-response.dto';

const jsonObject = { type: 'object', additionalProperties: true } as const;

export class ModuleResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    example: 'M001',
    description: 'System-generated; never changes',
  })
  code: string;

  @ApiProperty({ enum: ModuleStatus, enumName: 'ModuleStatus' })
  status: ModuleStatus;

  @ApiProperty({ example: 3, description: 'Number of units in the module' })
  unitCount: number;

  @ApiProperty({
    example: 12,
    description: 'Number of lessons across its units (D18 delete popup)',
  })
  lessonCount: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Signed URL of the thumbnail image, valid for 1 hour',
  })
  thumbnailUrl: string | null;

  @ApiProperty({ description: 'On sale to teachers for lifetime access' })
  forSale: boolean;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 12,
    description: 'USD dollars; kept when selling is turned off',
  })
  priceUsd: number | null;

  @ApiProperty()
  titleEn: string;

  @ApiProperty()
  titleMy: string;

  @ApiProperty(jsonObject)
  descriptionEn: object;

  @ApiProperty(jsonObject)
  descriptionMy: object;

  @ApiProperty()
  learningGoalEn: string;

  @ApiProperty()
  learningGoalMy: string;

  @ApiProperty(jsonObject)
  learningOutcomeEn: object;

  @ApiProperty(jsonObject)
  learningOutcomeMy: object;

  @ApiProperty({ type: TaxonomyResponseDto })
  level: TaxonomyResponseDto;

  @ApiProperty({ type: TaxonomyResponseDto })
  category: TaxonomyResponseDto;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class ModuleListResponseDto {
  @ApiProperty({ type: [ModuleResponseDto] })
  items: ModuleResponseDto[];

  @ApiProperty({ description: 'Total matches across all pages' })
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}
