const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

// Load the proto file
const PROTO_PATH = path.join(__dirname, 'user.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

// Load the gRPC package
const userProto = grpc.loadPackageDefinition(packageDefinition).user;

// Mock database
const users = [
  { id: '1', name: 'Alice', email: 'alice@example.com', age: 28 },
  { id: '2', name: 'Bob', email: 'bob@example.com', age: 32 },
  { id: '3', name: 'Charlie', email: 'charlie@example.com', age: 25 }
];

// Implementation of GetUser RPC
function getUser(call, callback) {
  const userId = call.request.id;
  console.log(`[Server] GetUser called for ID: ${userId}`);

  const user = users.find(u => u.id === userId);

  if (user) {
    // Success - return user
    callback(null, user);
  } else {
    // Error - user not found
    callback({
      code: grpc.status.NOT_FOUND,
      details: `User ${userId} not found`
    });
  }
}

// Implementation of StreamUsers RPC (server streaming)
function streamUsers(call) {
  console.log('[Server] StreamUsers called - streaming all users');

  // Send users one by one with delays (simulating real-time data)
  users.forEach((user, index) => {
    setTimeout(() => {
      console.log(`[Server] Sending user: ${user.name}`);
      call.write(user);  // Send one user to the stream

      // End stream after last user
      if (index === users.length - 1) {
        call.end();
      }
    }, index * 1000);  // 1 second delay between each user
  });
}

// Create and start the gRPC server
function main() {
  const server = new grpc.Server();

  // Register our service implementation
  server.addService(userProto.UserService.service, {
    getUser: getUser,
    streamUsers: streamUsers
  });

  // Bind to port and start
  const address = '0.0.0.0:50051';
  server.bindAsync(
    address,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Server error:', error);
        return;
      }
      console.log(`[Server] gRPC server running on ${address}`);
    }
  );
}

main();
