from orders.models import Order


def view_orders(user):
    """
    Fetch user's order history
    """

    if not user:
        return {
            "status": "login_required",
            "message": "Please login to view your orders."
        }

    orders = Order.objects.filter(user=user).prefetch_related("items")

    if not orders.exists():
        return {
            "status": "empty",
            "message": "You don't have any orders yet.",
            "orders": []
        }

    order_list = []

    for order in orders:

        items = []

        for item in order.items.all():
            product = item.product

            items.append({
                "product_name": product.name if product else "Unknown product",
                "quantity": item.quantity,
                "price": float(item.price)
            })

        order_list.append({
            "order_id": order.id,
            "status": order.status,
            "total_amount": float(order.total_amount),
            "created_at": order.created_at,
            "items": items
        })

    return {
        "status": "success",
        "orders": order_list
    }