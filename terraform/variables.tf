variable "aws_region" {
  description = "Región de AWS"
  default     = "us-west-2" # La región de tu token
}

variable "environment" {
  description = "Ambiente de despliegue (qa o main)"
  type        = string
}

variable "docker_image" {
  description = "Imagen de Docker construida por GitHub Actions"
  type        = string
}