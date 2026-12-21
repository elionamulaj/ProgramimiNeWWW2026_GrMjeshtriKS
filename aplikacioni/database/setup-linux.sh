#!/bin/bash
# MySQL Community Server për Linux x86_64 në dosjen e projektit.
set -eu
mkdir -p -m 700 .local
cd .local
if [ ! -x mysql-server/bin/mysqld ]; then
  curl -fsSL https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-8.4.13-linux-glibc2.28-x86_64-minimal.tar.xz -o mysql.tar.xz
  echo "5dfbb764f731df40ef9e4f5d69aed32bdac8ba1af20bd96b7d40a942d83d4ed2  mysql.tar.xz" | sha256sum -c -
  mkdir -p mysql-server
  tar -xf mysql.tar.xz -C mysql-server --strip-components=1
fi
if [ -f /usr/lib/x86_64-linux-gnu/libaio.so.1t64 ] && [ ! -e lib/libaio.so.1 ]; then
  mkdir -p lib
  ln -s /usr/lib/x86_64-linux-gnu/libaio.so.1t64 lib/libaio.so.1
fi
