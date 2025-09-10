import { ArgumentsHost, Catch, ExceptionFilter, HttpException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();

    let error: HttpException = new BadRequestException(exception.message);

    if (exception.code === 'P2002') {
      error = new ConflictException('Unique constraint violation.');
    } else if (exception.code === 'P2025') {
      error = new NotFoundException('Record not found.');
    }

    const status = (error.getStatus && error.getStatus()) || 400;
    res.status(status).json({ statusCode: status, message: error.message });
  }
}
