import { OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { MessagesWsService } from './messages-ws.service';
import { Server, Socket } from 'socket.io';
import { NewMessageDto } from './dtos/new-message.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';



@WebSocketGateway({cors: true})
export class MessagesWsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  
  @WebSocketServer() wws:Server;
  
  constructor(
    private readonly messagesWsService: MessagesWsService,
    private readonly jwtService: JwtService
  ) {}


  async handleConnection(client:Socket) {
    const token = client.handshake.headers.authentication as string;
    let payload: JwtPayload;

    try {
      payload = this.jwtService.verify(token);
      await this.messagesWsService.registerClient (client,payload.id);

    } catch (error) {
      client.disconnect();
      return;
      
    }
    // console.log({payload})    


    // console.log('Cliente conectado:', client.id);

    this.wws.emit('clients-update', this.messagesWsService.getConnectedClients())

  }


  handleDisconnect(client:Socket) {
    // console.log('Cliente desconectado:', client.id);
    this.messagesWsService.removeClient (client.id);
    this.wws.emit('clients-update', this.messagesWsService.getConnectedClients())
  }

  @SubscribeMessage('message-from-client')
  onMessageFromClient(client:Socket, payload:NewMessageDto){

    //! EMITE SOLO AL CLIENTE
    // client.emit('message-from-server',{
    //   fullName:'Soy Yo!!',
    //   message: payload.message || 'no-message'
    // })
    

    //! emitir a todos menos al cliente
    // client.broadcast.emit('message-from-server',{
    //   fullName:'Soy Yo!!',
    //   message: payload.message || 'no-message'
    // })



    this.wws.emit('message-from-server',{
      fullName:this.messagesWsService.getUserFullName(client.id),
      message: payload.message || 'no-message'
    })

  }

}
