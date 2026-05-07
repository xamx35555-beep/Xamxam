import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Phone, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useCreateOrder } from "@workspace/api-client-react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  customerName: z.string().min(2, "Nom requis (min 2 caracteres)"),
  customerEmail: z.string().email("Email invalide"),
  customerPhone: z.string().min(9, "Numero de telephone invalide"),
  paymentMethod: z.enum(["wave", "orange_money", "free_money"], { required_error: "Choisissez un moyen de paiement" }),
});

type FormData = z.infer<typeof schema>;

const PAYMENT_INFO = {
  wave: { name: "Wave", color: "border-blue-400 bg-blue-50", number: "+221 77 000 00 00", instructions: "Ouvrez Wave > Envoyer > Saisissez le numero ci-dessus" },
  orange_money: { name: "Orange Money", color: "border-orange-400 bg-orange-50", number: "#144*391*778900#", instructions: "Composez le code USSD sur votre telephone Orange" },
  free_money: { name: "Free Money", color: "border-green-400 bg-green-50", number: "36400", instructions: "Composez le 36400 et suivez les instructions" },
};

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createOrder = useCreateOrder();
  const [orderId, setOrderId] = useState<number | null>(null);
  const [successEmail, setSuccessEmail] = useState("");

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { customerName: "", customerEmail: "", customerPhone: "", paymentMethod: "wave" },
  });

  const selectedMethod = form.watch("paymentMethod");
  const payInfo = PAYMENT_INFO[selectedMethod];

  const formatPrice = (p: number) => p.toLocaleString("fr-FR") + " FCFA";

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) {
      toast({ title: "Panier vide", variant: "destructive" });
      return;
    }
    createOrder.mutate(
      {
        data: {
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          items: items.map((i) => ({ documentId: i.id })),
        },
      },
      {
        onSuccess: (order) => {
          setOrderId(order.id);
          setSuccessEmail(data.customerEmail);
          clearCart();
          // Sauvegarde en localStorage pour retrouver la commande sans re-saisir
          try {
            const saved = JSON.parse(localStorage.getItem("teranga_orders") ?? "[]");
            saved.unshift({ id: order.id, email: data.customerEmail, name: data.customerName, createdAt: new Date().toISOString() });
            localStorage.setItem("teranga_orders", JSON.stringify(saved.slice(0, 10)));
          } catch {}
        },
        onError: () => {
          toast({ title: "Erreur lors de la commande", variant: "destructive" });
        },
      }
    );
  };

  if (orderId !== null) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-card border border-card-border rounded-2xl p-8 text-center">
          <CheckCircle className="w-14 h-14 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--app-font-serif)" }}>
            Commande creee !
          </h2>
          <p className="text-muted-foreground mb-2">
            Votre commande <span className="font-bold text-primary">#{orderId}</span> a ete enregistree.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Envoyez maintenant le montant par <strong>{payInfo.name}</strong> au{" "}
            <strong>{payInfo.number}</strong>, puis uploadez la preuve de paiement.
          </p>
          <Link href={`/order/${orderId}?email=${encodeURIComponent(successEmail)}`}>
            <Button className="w-full gap-2" size="lg" data-testid="button-track-order">
              Uploader la preuve de paiement
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Votre panier est vide</h2>
          <Link href="/catalog">
            <Button className="mt-4">Explorer le catalogue</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/cart" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Retour au panier
        </Link>
        <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: "var(--app-font-serif)" }}>
          Finaliser la commande
        </h1>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                {/* Customer info */}
                <div className="bg-card border border-card-border rounded-xl p-5">
                  <h2 className="font-bold mb-4">Vos informations</h2>
                  <div className="space-y-4">
                    <FormField control={form.control} name="customerName" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom complet</FormLabel>
                        <FormControl>
                          <Input placeholder="Moussa Diallo" {...field} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="customerEmail" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="moussa@example.com" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="customerPhone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telephone</FormLabel>
                        <FormControl>
                          <Input placeholder="+221 77 000 00 00" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Payment method */}
                <div className="bg-card border border-card-border rounded-xl p-5">
                  <h2 className="font-bold mb-4">Moyen de paiement</h2>
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <div className="grid grid-cols-3 gap-3">
                          {(Object.keys(PAYMENT_INFO) as Array<keyof typeof PAYMENT_INFO>).map((method) => (
                            <button
                              key={method}
                              type="button"
                              className={`border-2 rounded-xl p-3 text-center transition-all cursor-pointer ${
                                field.value === method
                                  ? PAYMENT_INFO[method].color + " border-opacity-100"
                                  : "border-border hover:border-primary/30"
                              }`}
                              onClick={() => field.onChange(method)}
                              data-testid={`button-payment-${method}`}
                            >
                              <Phone className="w-5 h-5 mx-auto mb-1 text-foreground" />
                              <div className="text-xs font-semibold">{PAYMENT_INFO[method].name}</div>
                            </button>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Payment instructions */}
                  <div className={`mt-4 border-2 rounded-xl p-4 ${payInfo.color}`}>
                    <p className="font-semibold text-sm mb-1">Instructions de paiement</p>
                    <p className="text-sm text-muted-foreground mb-2">{payInfo.instructions}</p>
                    <div className="bg-white/60 rounded-lg px-3 py-2 font-mono font-bold text-center text-foreground">
                      {payInfo.number}
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Montant a envoyer : <strong className="text-foreground">{formatPrice(total)}</strong>
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={createOrder.isPending}
                  data-testid="button-submit-order"
                >
                  {createOrder.isPending ? "Creation en cours..." : `Commander — ${formatPrice(total)}`}
                </Button>
              </form>
            </Form>
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-card border border-card-border rounded-xl p-5 sticky top-24">
              <h2 className="font-bold mb-4">Resume ({items.length})</h2>
              <div className="space-y-2 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">{item.title}</span>
                      <span className="font-medium flex-shrink-0">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-3">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
