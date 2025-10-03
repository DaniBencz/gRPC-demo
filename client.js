const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

// Load the same proto file as the server
const PROTO_PATH = path.join(__dirname, 'user.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

// Create a client instance
const client = new userProto.UserService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Example 1: Simple request-response
function testGetUser() {
  console.log('\n=== Testing GetUser (simple RPC) ===');

  // Call the remote procedure - looks like a local function!
  client.getUser({ id: '2' }, (error, user) => {
    if (error) {
      console.error('[Client] Error:', error.details);
      return;
    }
    console.log('[Client] Received user:', user);
    // Output: { id: '2', name: 'Bob', email: 'bob@example.com', age: 32 }
  });
}

// Example 2: Server streaming
function testStreamUsers() {
  console.log('\n=== Testing StreamUsers (server streaming) ===');

  // Call returns a stream object
  const call = client.streamUsers({});

  // Listen for data events - each user comes in separately
  call.on('data', (user) => {
    console.log('[Client] Streamed user:', user);
  });

  // Stream ended
  call.on('end', () => {
    console.log('[Client] Stream ended');
  });

  // Handle errors
  call.on('error', (error) => {
    console.error('[Client] Stream error:', error);
  });
}

// Run examples
setTimeout(() => {
  testGetUser();
}, 500);

setTimeout(() => {
  testStreamUsers();
}, 2000);
