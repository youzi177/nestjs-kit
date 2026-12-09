import { Module } from '@nestjs/common';
import { EventsGateway } from './events.gateway.js';
import { WsAllExceptionsFilter } from '../filters/ws-exception.filter.js';

@Module({
  providers: [EventsGateway, WsAllExceptionsFilter],
})
export class WebSocketModule {}
