import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Socket, Server } from "socket.io";
import { UserDto } from "../dtos/user-dto";


@WebSocketGateway(3002, { cors: {origin: '*'} })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {

    private usersDB: UserDto[] = [];

    @WebSocketServer() server!: Server;

    handleConnection(client: Socket) {
        console.log('New user connected: ', client.id);
        this.server.emit('user-joined', {
            message: `New user connected: ${client.id}`,
        });
    };

    handleDisconnect(client: Socket) {
        console.log('User disconnected: ', client.id);
        this.server.emit('user-left', {
            message: `User disconnected: ${client.id}`,
        });
        this.usersDB = this.usersDB.filter(user => user.userId != client.id)
    }

    @SubscribeMessage('join')
    handleJoin(
        @MessageBody() nickname: string,
        @ConnectedSocket() client: Socket,
    ){
        const newUser: UserDto = {
            userNickname: nickname,
            userId: client.id,
        }

        this.usersDB.push(newUser);
        console.log(`User: ${nickname} with ID: ${client.id}`)
        this.server.emit('joinMessage', `${nickname} joined the chat!`);
    };

    @SubscribeMessage('sendMessage')
    handleMessage(
        @MessageBody() data: string, 
        @ConnectedSocket() client: Socket
    ){
        const objData =JSON.parse(data);

        const currentUser = this.usersDB.find(user => user.userId === client.id);

        const senderName = currentUser ? currentUser.userNickname : 'Guest';

        const enrichedData = {
            ...objData,
            senderId: client.id,
            senderName: senderName,
            timestamp: new Date().toISOString(),
        }
        this.server.emit('newMessage', enrichedData);
        
    }
}