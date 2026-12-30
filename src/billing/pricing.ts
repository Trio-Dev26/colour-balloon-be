import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Max, Min } from 'class-validator';
import { Prisma } from '../../generated/prisma/client';

/** Prices are US dollars as the admin types them (13 or 12.5), stored exactly as DECIMAL(10,2). */
export const MAX_PRICE_USD = 1000;

/** A USD price in dollars with at most 2 decimals, $0.01 to $1,000.00. */
export const PriceUsd = (required: boolean) =>
  applyDecorators(
    ApiProperty({
      required,
      example: 13,
      minimum: 0.01,
      maximum: MAX_PRICE_USD,
      description: 'USD price in dollars (13 = $13.00), at most 2 decimals',
    }),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(MAX_PRICE_USD),
  );

type Price = Prisma.Decimal | number | null;

/** A stored DECIMAL as a JSON number (Prisma returns Decimal objects, which serialise as strings). */
export const toDollars = (price: Prisma.Decimal | null): number | null =>
  price === null ? null : price.toNumber();

type PriceTarget = { planId: string } | { moduleId: string };

/**
 * Logs a plan or module price change: old and new price, who, when
 * (Plans & Payment acceptance criteria). Call it in the transaction that changes the price;
 * an unchanged price writes nothing.
 */
export async function recordPriceChange(
  tx: Prisma.TransactionClient,
  target: PriceTarget,
  oldPrice: Price,
  newPrice: Price,
  changedById: string,
): Promise<void> {
  if (newPrice === null) return;
  if (oldPrice !== null && new Prisma.Decimal(oldPrice).equals(newPrice))
    return;
  await tx.priceChange.create({
    data: { ...target, oldPrice, newPrice, changedById },
  });
}
