FROM node:22-bookworm-slim AS media
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /build
COPY public/demo/ ./demo/
RUN mkdir out && for i in a b; do ffmpeg -hide_banner -loglevel error -i demo/demo-$i.mp3 -c:a aac -b:a 128k -movflags +faststart out/demo-$i.m4a; done
FROM node:22-bookworm-slim
WORKDIR /app
COPY gateway/server.cjs gateway/nodelink.cjs ./gateway/
COPY api/multi-resolve.js ./api/multi-resolve.js
COPY --from=media /build/out ./gateway/media
USER node
EXPOSE 8080
CMD ["node","gateway/server.cjs"]
