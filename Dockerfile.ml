FROM alpine:3.20
RUN apk add --no-cache bash
WORKDIR /worker
COPY . /worker
CMD ["bash", "-lc", "echo 'ProfitLens ML worker placeholder started'; tail -f /dev/null"]
