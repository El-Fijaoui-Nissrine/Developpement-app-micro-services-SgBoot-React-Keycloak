FROM maven:3.9.9-eclipse-temurin-21-alpine AS build

WORKDIR /app

# Copier le POM parent et les fichiers nécessaires
COPY pom.xml ./
COPY product-service/pom.xml ./product-service/

# Télécharger les dépendances
RUN mvn dependency:go-offline -B -f product-service/pom.xml || true

# Copier le code source
COPY product-service/src ./product-service/src

# Build du projet
RUN mvn clean package -DskipTests -f product-service/pom.xml

# Stage de runtime
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copier le JAR depuis le stage de build
COPY --from=build /app/product-service/target/*.jar app.jar

# Exposer le port
EXPOSE 8081

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8081/actuator/health || exit 1

# Lancer l'application
ENTRYPOINT ["java", "-jar", "app.jar"]