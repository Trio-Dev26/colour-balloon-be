import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdatePlanStatusDto {
  @ApiProperty({ description: 'true = Active (shown to customers)' })
  @IsBoolean()
  active: boolean;
}
