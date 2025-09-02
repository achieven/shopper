#!/bin/bash

# Wait for Couchbase to be ready
echo "Waiting for Couchbase to be ready..."
until curl -s http://localhost:8091/pools > /dev/null; do
    sleep 1
done

# Initialize the cluster
echo "Initializing Couchbase cluster..."
curl -u Administrator:password -v -X POST http://localhost:8091/pools/default \
  -d memoryQuota=512 \
  -d indexMemoryQuota=256 \
  -d ftsMemoryQuota=256 \
  -d eventingMemoryQuota=256 \
  -d analyticsMemoryQuota=1024

# Rename the node
curl -u Administrator:password -v -X POST http://localhost:8091/node/controller/rename \
  -d hostname=127.0.0.1

# Setup services
curl -u Administrator:password -v -X POST http://localhost:8091/node/controller/setupServices \
  -d services=kv%2Cn1ql%2Cindex%2Cfts%2Ceventing%2Canalytics

# Create the bucket
echo "Creating shopflow bucket..."
curl -u Administrator:password -v -X POST http://localhost:8091/pools/default/buckets \
  -d name=shopflow \
  -d ramQuotaMB=100 \
  -d authType=sasl \
  -d saslPassword=password

# Create indexes
echo "Creating indexes..."
sleep 5  # Wait for bucket to be ready

# Create primary indexes for each collection
curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`requests\`"

curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`request_items\`"

curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`users\`"

curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`products\`"

curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`invoices\`"

curl -u Administrator:password -v -X POST http://localhost:8093/query/service \
  -d statement="CREATE PRIMARY INDEX ON \`shopflow\`.\`_default\`.\`outbox_messages\`"

echo "Couchbase initialization completed!"
