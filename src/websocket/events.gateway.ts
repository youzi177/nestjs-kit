import { UseFilters } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';
import { WsAllExceptionsFilter } from '../filters/ws-exception.filter.js';

@WebSocketGateway({
  // 指定 WebSocket 命名空间
  namespace: '/events',
})
// 为当前 Gateway 注册异常过滤器
@UseFilters(WsAllExceptionsFilter)
export class EventsGateway {
  // 监听客户端发送的 message 事件
  @SubscribeMessage('message')
  handleMessage() {
    // 主动抛出 WebSocket 异常
    throw new WsException('Invalid message');
  }
}
