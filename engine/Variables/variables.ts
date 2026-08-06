import { type Balance, type OrderBook } from "../types.ts";

// In-Memory state stores for the exchange matching engine

/**
 * Maps User ID -> Balance Details (INR & other assets)
 */
export const balances: Record<string, Balance> = {};

/**
 * Maps Symbol (e.g. "BTC_INR") -> OrderBook details
 */
export const STOCKS: Record<string, OrderBook> = {};
