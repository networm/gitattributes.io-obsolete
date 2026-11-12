##############################################################################################################################
##                                                                                                                          ##
##  We recommend building with buildx:                                                                                      ##
##                                                                                                                          ##
##  // Note: you can use the standard `docker build` command, but there is no multi-CPU architecture support                ##
##                                                                                                                          ##
##  // Create buildx instance                                                                                               ##
##  docker buildx create --driver docker-container --name builder --bootstrap --use                                         ##
##                                                                                                                          ##
##  // Login to Rregistry                                                                                                   ##
##  docker login [REGSITRY_ADDRESS]                                                                                         ##
##                                                                                                                          ##
##  // Build the docker image (both x86 and amd64 are supported)                                                            ##
##  docker buildx build --platform=linux/amd64,linux/arm64 --push -t [REGISTRY_ADDRESS]/[REGISTRY_USERNAME]/gitattributes.io . ##
##                                                                                                                          ##
##############################################################################################################################

# Build swift backend
FROM swift:5.6-focal AS swift-builder

COPY . /gitattributes.io

WORKDIR /gitattributes.io

RUN set -ex \
    && apt update \
    && apt install libssl-dev -y \
    && swift package clean \
    && swift package update \
    && swift build -Xswiftc -static-stdlib -j $(nproc) -c release \
    && mv $(swift build -Xswiftc -static-stdlib -c release --show-bin-path)/Run /tmp/Run

# Build node frontend
FROM node:lts AS node-builder

COPY . /gitattributes.io

WORKDIR /gitattributes.io

# Chromium is only needed by the e2e tests (puppeteer), not by the frontend build
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1

# Recent node images no longer bundle yarn
RUN set -ex \
    && (command -v yarn || npm install -g yarn@1) \
    && yarn install \
    && yarn build \
    && rm -rf node_modules

# Build final image
# Same distro as swift-builder: the binary links the system OpenSSL 1.1 (via swift-nio-ssl),
# which newer Debian/Ubuntu releases no longer ship
FROM ubuntu:focal AS dest

WORKDIR /app

# The environment variable is set to empty(use the default value)
ARG HOST_ORIGIN
ARG BASE_PREFIX
ARG GOOGLE_ANALYTICS_UID

# Copy the project and remove the node frontend
COPY . ./
COPY .git ./

# Install some necessary dependencies
RUN set -ex \
    && apt update \
    && apt install git ca-certificates libcurl4 libssl1.1 dumb-init --no-install-recommends -y \
    && git submodule update --init --recursive \
    && rm -rf /app/Public /app/Resources \
    && apt autoremove -y \
    && apt autoclean -y

# Copy all newly compiled files to the final image
COPY --from=swift-builder /tmp/Run /app/Run
COPY --from=node-builder /gitattributes.io/Public /app/Public
COPY --from=node-builder /gitattributes.io/Resources /app/Resources

EXPOSE 8080/tcp

# Add dump-init to ensure container can respond to exit signals
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# System signals are taken over by dump-init, we can use `exec` to execute
# commands without worrying about signal forwarding and zombie processes
# See Also: https://docs.docker.com/engine/reference/builder/#cmd
CMD ["/app/Run", "serve", "-e", "prod", "-b", "0.0.0.0"]
