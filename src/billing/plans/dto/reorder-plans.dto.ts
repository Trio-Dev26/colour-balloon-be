import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { PlanAudience } from '../../../../generated/prisma/enums';

export class ReorderPlansDto {
  @ApiProperty({ enum: PlanAudience, enumName: 'PlanAudience' })
  @IsEnum(PlanAudience)
  audience: PlanAudience;

  @ApiProperty({
    type: [String],
    format: 'uuid',
    description:
      'Every plan of the audience, exactly once, in the new order (first = shown first)',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  planIds: string[];
}
