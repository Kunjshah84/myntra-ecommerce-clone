from cart.models import Cart, CartItem


def view_cart(user):
    """
    Fetch cart items for the user.
    """

    if not user:
        return {
            "status": "login_required",
            "message": "Please login to view your cart."
        }

    try:
        cart = Cart.objects.get(user=user)
    except Cart.DoesNotExist:
        return {
            "status": "empty",
            "message": "Your cart is empty.",
            "items": []
        }

    items = CartItem.objects.filter(cart=cart)

    if not items.exists():
        return {
            "status": "empty",
            "message": "Your cart is empty.",
            "items": []
        }

    cart_items = []
    total_price = 0

    for item in items:
        product = item.product
        price = float(item.price_at_time)
        quantity = item.quantity

        total_price += price * quantity

        cart_items.append({
            "product_id": product.id,
            "name": product.name,
            "price": price,
            "quantity": quantity,
            "image": product.image
        })

    return {
        "status": "success",
        "total_items": len(cart_items),
        "total_price": total_price,
        "items": cart_items
    }