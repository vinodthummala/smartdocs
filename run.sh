#!/usr/bin/env sh
mkdir -p out
javac -encoding UTF-8 -d out src/InvoiceApp.java
java -cp out InvoiceApp
