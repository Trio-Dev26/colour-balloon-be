import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AdminOnly } from '../../auth/decorators/admin-only.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/strategies/jwt.strategy';
import { CreatePlanDto } from './dto/create-plan.dto';
import { ListPlansQueryDto } from './dto/list-plans-query.dto';
import { PlanResponseDto } from './dto/plan-response.dto';
import { ReorderPlansDto } from './dto/reorder-plans.dto';
import { UpdatePlanStatusDto } from './dto/update-plan-status.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlansService } from './plans.service';

@ApiTags('plans')
@AdminOnly()
@Controller('admin/plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @ApiOperation({ summary: 'List plans, ordered by audience then position' })
  @ApiOkResponse({ type: [PlanResponseDto] })
  findAll(@Query() query: ListPlansQueryDto) {
    return this.plansService.findAll(query);
  }

  // Declared before ':id' so "reorder" is never taken for an id.
  @Patch('reorder')
  @ApiOperation({ summary: "Set the order of one audience's plans (drag)" })
  @ApiOkResponse({ type: [PlanResponseDto] })
  @ApiBadRequestResponse({
    description: 'planIds is not exactly the plans of the audience',
  })
  reorder(@Body() dto: ReorderPlansDto) {
    return this.plansService.reorder(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one plan' })
  @ApiOkResponse({ type: PlanResponseDto })
  @ApiNotFoundResponse({ description: 'Plan does not exist' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a plan (starts Inactive, at the end)' })
  @ApiCreatedResponse({ type: PlanResponseDto })
  @ApiBadRequestResponse({
    description:
      'Invalid body, a Free plan with a price, or a Paid plan without',
  })
  create(@Body() dto: CreatePlanDto) {
    return this.plansService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Edit a plan (audience and type never change); price changes are logged',
  })
  @ApiOkResponse({ type: PlanResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid body or price for the type' })
  @ApiNotFoundResponse({ description: 'Plan does not exist' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePlanDto,
    @CurrentUser() admin: JwtPayload,
  ) {
    return this.plansService.update(id, dto, admin.sub);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Set a plan Active or Inactive (list toggle)' })
  @ApiOkResponse({ type: PlanResponseDto })
  @ApiNotFoundResponse({ description: 'Plan does not exist' })
  @ApiConflictResponse({
    description: 'The audience already has an active Free plan (R1)',
  })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePlanStatusDto,
    @CurrentUser() admin: JwtPayload,
  ) {
    return this.plansService.setActive(id, dto.active, admin.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an unused plan' })
  @ApiNoContentResponse({ description: 'Plan deleted' })
  @ApiNotFoundResponse({ description: 'Plan does not exist' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.remove(id);
  }
}
