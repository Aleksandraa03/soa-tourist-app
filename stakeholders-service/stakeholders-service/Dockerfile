# =========================
# RUNNING APP
# =========================

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .

RUN dotnet restore "stakeholders-service.csproj"
RUN dotnet build "stakeholders-service.csproj" -c Release

FROM build AS publish
RUN dotnet publish "stakeholders-service.csproj" -c Release -o /app/publish

ENV ASPNETCORE_URLS=http://+:80

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
CMD ["dotnet", "stakeholders-service.dll"]


# =========================
# MIGRATION STAGE
# =========================

FROM build AS migration-base
ENV PATH="$PATH:/root/.dotnet/tools"
RUN dotnet tool install --global dotnet-ef --version 8.0.*

FROM migration-base AS execute-migration
CMD PATH="$PATH:/root/.dotnet/tools" \
    dotnet ef database update \
    -s stakeholders-service.csproj \
    --configuration Release