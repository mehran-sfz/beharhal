# Dockerfile for the Unsend Project

# Use the official Python image from the Docker Hub
FROM python:3.11-slim

# Set the working directory in the container
WORKDIR /usr/src/app

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Install system dependencies
RUN apt-get update && apt-get install -y build-essential libpq-dev cron tzdata && \
    rm -rf /var/lib/apt/lists/*

# Set Timezone Environment Variable
ENV TZ=Asia/Tehran

# Copy requirements first (for better caching)
COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copy the rest of the application
COPY . .

# --- NEW SECTION START ---
# Copy entrypoint script
COPY entrypoint.sh .

# Make the entrypoint script executable
RUN sed -i 's/\r$//g' /usr/src/app/entrypoint.sh
RUN chmod +x entrypoint.sh

# Define the entrypoint
ENTRYPOINT ["/usr/src/app/entrypoint.sh"]
# --- NEW SECTION END ---
# Render supplies PORT; local Compose can still override the command.
CMD ["sh", "-c", "exec gunicorn podcastsite.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${WEB_CONCURRENCY:-2} --timeout 60 --access-logfile - --error-logfile -"]
