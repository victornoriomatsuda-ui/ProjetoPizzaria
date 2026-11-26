"use client"

import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { Order } from "@/lib/types";
import { EyeIcon, RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { OrderModal } from "./orderModal";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

interface OrderProps{
    token:string;
}

export function Orders({token}:OrderProps){

    const[loading, setLoading] = useState(true);
    const[orders, setOrders] = useState<Order[]>([]);
    const[selectedOrder, setSelectedOrder] = useState<null | string> (null)

    const fetchOrders = async () => {
        try {
           
            const response = await apiClient<Order[]>("/orders?draft=false",{
                method: "GET",
                token: token
            });

            const pendingOrders = response.filter(order => !order.status)

            setOrders(pendingOrders);
            setLoading(false);

        } catch (error) {
            setLoading(false);
        }
    };

    useEffect(() => {
        async function loadOrders(){
            await fetchOrders();
        }

        loadOrders();
    },[])

    const calculateTotal = (order:Order) => {
        if(!order.items) return 0;

        return order.items.reduce((total, item) =>{
            return total + item.product.price * item.amount
        }, 0)
    }

    return(
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl ">Pedidos</h1>
                </div>

                <Button onClick={fetchOrders}>
                    <RefreshCcw className="size-15 p-4"/>
                </Button>                
            </div>

            <div>
                {loading ? (
                    <div><p>Carregando...</p></div>
                ):orders.length === 0 ? (
                    <div>
                        <p>Nenhum pedido</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {orders.map((order) => (
                            <Card key={order.id} className="bg-chart-3 text-white min-h-7">
                               <CardHeader>
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-lg font-bold">
                                            Mesa:{order.table}
                                        </CardTitle>
                                        <Badge className="select-none">
                                            produção
                                        </Badge>
                                    </div>
                               </CardHeader>

                               <CardContent className="space-y-3 sm:space-y-4 mt-auto">
                                    <div>
                                        {order.items && order.items.length > 0 &&(
                                            <div className="space-y-1">
                                                {order.items.slice(0,2).map(item => (
                                                    <p 
                                                    className="text-2xl sm:text-3xl" 
                                                    key={item.id}>{item.amount}x 
                                                        <span 
                                                        className="font-bold">{item.product.name}
                                                        </span>
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col xl:flex:row items-center justify-between pt-4 border-t gap-3">
                                        <div className="self-start">
                                            <p className="">Total</p>
                                            <p className="font-bold text-2xl">{priceFormatter.format(calculateTotal(order)/ 100)}</p>
                                        </div>
                                        <Button className="w-auto" onClick={() => setSelectedOrder(order.id)}>
                                            <EyeIcon/>
                                            Detalhes
                                        </Button>
                                    </div>
                               </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
            <OrderModal
            orderId={selectedOrder}
            onClose={async() => {
                setSelectedOrder(null);
                await fetchOrders();
            }}
            token={token}
            />
        </div>

        
    );
}