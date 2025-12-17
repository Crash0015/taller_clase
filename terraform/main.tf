provider "aws" {
  region = var.aws_region
}

# 1. Crear un Grupo de Seguridad (Firewall)
resource "aws_security_group" "web_sg" {
  name        = "agenda-sg-${var.environment}"
  description = "Permitir HTTP y SSH"

  ingress {
    from_port   = 3000   # Puerto de tu App Node.js
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# 2. Crear la Instancia EC2
resource "aws_instance" "app_server" {
  ami           = "ami-03f65b8614a860c29" # Asegúrate que esta AMI sea válida en us-west-2
  instance_type = "t2.micro"
  
  # key_name      = "vockey"  <--- ¡BORRA O COMENTA ESTA LÍNEA CON #!

  vpc_security_group_ids = [aws_security_group.web_sg.id]

  tags = {
    Name = "AgendaApp-${var.environment}"
  }

  user_data = <<-EOF
              #!/bin/bash
              apt-get update
              apt-get install -y docker.io
              systemctl start docker
              systemctl enable docker
              docker run -d -p 3000:3000 --restart always ${var.docker_image}
              EOF
}

# 3. Output: Mostrar la IP pública al terminar
output "public_ip" {
  value = aws_instance.app_server.public_ip
}