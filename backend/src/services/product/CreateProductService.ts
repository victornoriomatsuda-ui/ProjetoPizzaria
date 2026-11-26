import { Readable } from "node:stream";
import cloudinary from "../../config/cloudinary";
import { prisma } from "../../prisma";

interface CreateProductServiceProp{
    name:string;
    price:number;
    description:string;
    category_id:string;
    imageBuffer:Buffer;
    imageName:string;
}
export class CreateProductService {
    async execute({name,price,description,category_id,imageBuffer,imageName}:CreateProductServiceProp){
        
        const categoryExist = await prisma.category.findFirst({
            where:{
                id: category_id
            }
        })
        if(!categoryExist){
            throw new Error("Categoria não encontrada")
        }

        let bannerUrl = "";

        try {
            
            const result = await new Promise<any>((resolve,reject) => {
                const uploadStream = cloudinary.uploader.upload_stream({
                    folder:"products",
                    resource_type: "image",
                    public_id: `${Date.now()}-${imageName.split(".")[0]}`
                },(error, result) => {
                    if(error) reject(error);
                    else resolve(result);
                })
                
                const bufferStream = Readable.from(imageBuffer)
                bufferStream.pipe(uploadStream)
            })
            console.log(result);
            bannerUrl=result.secure_url;

            

        } catch (error) {
            throw new Error("Erro ao fazer upload da imagem")
        }

        const product = await prisma.product.create({
            data:{
            name: name,
            price:price,
            description:description,
            banner: bannerUrl,
            category_id: category_id,
            },
            select:{
                id: true,
                name:true,
                price: true,
                description:true,
                category_id:true,
                banner: true,
                createdAt:true,
            }
        })
        return product;
    }
}