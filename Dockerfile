FROM eclipse-temurin:21-jre
WORKDIR /app
COPY src src
COPY public public
COPY run.sh run.sh
RUN javac -encoding UTF-8 -d out src/InvoiceApp.java
EXPOSE 8080
CMD ["java", "-cp", "out", "InvoiceApp"]
