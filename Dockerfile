FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
COPY auth-service/pom.xml auth-service/pom.xml
COPY catalog-service/pom.xml catalog-service/pom.xml
COPY auth-service/src auth-service/src
COPY catalog-service/src catalog-service/src
ARG MODULE
RUN mvn -B -pl "$MODULE" -am package -DskipTests && cp "$MODULE"/target/*.jar /app.jar
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app.jar app.jar
ENTRYPOINT ["java","-jar","app.jar"]
