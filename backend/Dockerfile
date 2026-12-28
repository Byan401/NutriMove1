FROM python:3.11-slim

RUN useradd -m -u 1000 user

WORKDIR /home/user/app

COPY --chown=user requirements.txt .

# Install system-wide (as root) so uvicorn does not depend on HOME or PATH
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=user . .

USER user

ENV HOME=/home/user
ENV PYTHONUNBUFFERED=1

EXPOSE 8000

CMD ["sh", "-c", "python -m uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]