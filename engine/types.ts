/**
 * Core type definitions for the Distributed Exchange Engine
 */

/**
 * Represents available and locked balances for an asset.
 */
export interface AssetBalance {
  available: number;
  locked: number;
}

/**
 * User balance sheet mapping asset names (e.g. INR, BTC, ETH) to their balance details.
 */
export interface Balance {
  INR: AssetBalance;
  [asset: string]: AssetBalance;
}

/**
 * Represents order book YES/NO stock balance for opinion trading (if applicable) or standard stocks.
 */
export interface StockOptionBalance {
  yes: AssetBalance;
  no: AssetBalance;
}

export interface UserStockBalances {
  [stockSymbol: string]: StockOptionBalance;
}

/**
 * Valid order execution sides.
 */
export type OrderSide = "buy" | "sell";

/**
 * Supported order types.
 */
export type OrderType = "limit" | "market";

/**
 * States an order can cycle through.
 */
export type OrderStatus =
  | "new"
  | "partially_filled"
  | "filled"
  | "cancelled"
  | "rejected";

/**
 * Represents a single limit or market order.
 */
export interface Order {
  id: string;
  userId: string;
  symbol: string;
  price: number;
  quantity: number;
  remainingQuantity: number;
  side: OrderSide;
  type: OrderType;
  status: OrderStatus;
  timestamp: number;
}

/**
 * Represents a single price point level in the order book.
 */
export interface OrderBookLimit {
  price: number;
  orders: Order[];
  totalQuantity: number;
}

/**
 * An order book for a given trading pair (e.g., BTC_INR).
 */
export interface OrderBook {
  symbol: string;
  bids: OrderBookLimit[]; // Sorted descending by price
  asks: OrderBookLimit[]; // Sorted ascending by price
}

/**
 * Represents an executed trade between two orders.
 */
export interface Trade {
  id: string;
  symbol: string;
  price: number;
  quantity: number;
  buyerOrderId: string;
  sellerOrderId: string;
  buyerUserId: string;
  sellerUserId: string;
  timestamp: number;
}

/**
 * Parameters defining a supported market/trading pair.
 */
export interface Market {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  minPrice?: number;
  maxPrice?: number;
  tickSize?: number;
  minQty?: number;
  stepSize?: number;
  isActive: boolean;
}

/**
 * Supported event names transmitted over Kafka.
 */
export type EventType =
  | "ORDER_CREATED"
  | "ORDER_CANCELLED"
  | "TRADE_EXECUTED"
  | "BALANCE_UPDATED"
  | "WALLET_DEPOSITED"
  | "WALLET_WITHDRAWN"
  | "MARKET_ADDED";

/**
 * Structure of messages published to the event bus.
 */
export interface EventMessage<T = any> {
  type: EventType;
  data: T;
  timestamp: number;
}
