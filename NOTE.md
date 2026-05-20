На OnGatewayDisconnect делать "client.disconnect()" не нужно, это делается автоматом.
Можно использовать при: 1. Авторизации (например невалидный ДЖВТ); 2. Бан; 3.Нарушение правил;

this.server.emit() - отправляем всем пользователям

this.server.to(data.roomId).emit('newMessage', data) - отправляем всем но в определенную комнату

@SubscribeMessage('sendMessage')
    handleMessage(
        @MessageBody() data: string, 
        @ConnectedSocket() client: Socket
    ){
        const objData =JSON.parse(data);
        const enrichedData = {
            ...objData,
            senderId: client.id,
            timestamp: new Date().toISOString(),
        }
        this.server.emit('newMessage', enrichedData);
    }

Согласно док-ции неста messageBody всегда string, поэтому для JSON, надо парсить