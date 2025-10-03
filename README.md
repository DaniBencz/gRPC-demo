## How It Works

**The Contract (user.proto):**
- Defines the API interface - services, methods, and data structures
- Both client and server load this file to understand the contract
- `syntax = "proto3"` is the current version
- Field numbers (like `= 1`) are for binary serialization (never change these once deployed)

**The Server (server.js):**
1. Loads the proto file using `protoLoader`
2. Implements the RPC methods as regular JavaScript functions:
   - `getUser`: receives request, looks up user, calls callback with result
   - `streamUsers`: uses `call.write()` to send multiple messages, then `call.end()`
3. Registers implementations with `server.addService()`
4. Starts listening on port 50051

**The Client (client.js):**
1. Loads the same proto file
2. Creates a client stub that connects to `localhost:50051`
3. Calls remote methods:
   - **Simple RPC**: `client.getUser({id: '2'}, callback)` - looks like a local async function
   - **Streaming RPC**: `client.streamUsers({})` returns a stream object, listen with `.on('data', ...)`

**Key Points:**
- No REST routes, no HTTP verbs - just function calls
- Type safety from proto definitions (even better with TypeScript)
- Streaming is built-in, not an afterthought
- Binary protocol over HTTP/2 - faster than JSON

**To run this:**
```bash
npm install @grpc/grpc-js @grpc/proto-loader
node server.js  # Terminal 1
node client.js  # Terminal 2
```