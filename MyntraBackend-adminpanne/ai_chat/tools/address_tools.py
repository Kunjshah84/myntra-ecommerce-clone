from addresses.models import Address


def view_addresses(user):
    """
    Fetch saved addresses for the user.
    """

    if not user:
        return {
            "status": "login_required",
            "message": "Please login to view your saved addresses."
        }

    addresses = Address.objects.filter(user=user)

    if not addresses.exists():
        return {
            "status": "empty",
            "message": "You have not saved any addresses yet.",
            "addresses": []
        }

    address_list = []

    for addr in addresses:
        address_list.append({
            "id": addr.id,
            "full_name": addr.full_name,
            "phone_number": addr.phone_number,
            "address_line1": addr.address_line1,
            "address_line2": addr.address_line2,
            "city": addr.city,
            "state": addr.state,
            "postal_code": addr.postal_code,
            "country": addr.country,
            "is_default": addr.is_default
        })

    return {
        "status": "success",
        "addresses": address_list
    }