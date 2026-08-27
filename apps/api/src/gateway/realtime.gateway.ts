import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join:department')
  handleJoinDepartment(
    @ConnectedSocket() client: Socket,
    @MessageBody() departmentId: string,
  ) {
    client.join(`department:${departmentId}`);
    this.logger.log(`Socket ${client.id} joined department room: ${departmentId}`);
    return { event: 'joined', departmentId };
  }

  @SubscribeMessage('join:project')
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() projectId: string,
  ) {
    client.join(`project:${projectId}`);
    return { event: 'joined', projectId };
  }

  emitTaskUpdated(departmentId: string, task: any) {
    this.server?.to(`department:${departmentId}`)?.emit('task:updated', task);
    this.server?.emit('global:task_activity', task);
  }

  emitPresenceChanged(userId: string, status: string) {
    this.server?.emit('presence:changed', { userId, status, timestamp: new Date() });
  }

  emitNotification(userId: string, notification: any) {
    this.server?.to(`user:${userId}`)?.emit('notification:new', notification);
  }
}
