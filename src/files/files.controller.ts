import { Controller, Get, Post, Body, Patch, Param, Res, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';
import { FilesService } from './files.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileFilter } from './helpers/fileFilter.helper';
import { diskStorage } from 'multer';
import { fileNamer } from './helpers/fileNamer.helper';
import { get } from 'http';
import { ConfigService } from '@nestjs/config';


@Controller('files')
export class FilesController {
  constructor(
    private readonly confiService: ConfigService,
    private readonly filesService: FilesService) {}

  
  @Get('product/:imageName')
  findProductName(
    @Res() res: Express.Response,
    @Param('imageName')imageName: string){
    
    const path = this.filesService.getStaticProductImage(imageName);
    
    
    return path;
  }
  
  
  
  @Post('product')
  @UseInterceptors(FileInterceptor('file',{
    fileFilter:fileFilter,
    storage: diskStorage({

      destination: './static/upload',

      filename: fileNamer

    })
  }))
  uploadProductImage( @UploadedFile() file: Express.Multer.File){


    if (!file){
      throw new BadRequestException('make sure that the file an image');
    }


    const secureUrl = `${this.confiService.get('HOST_API')}/files/product/${file.filename}`;

    return {
      secureUrl 
    } ;

  }
  
}
