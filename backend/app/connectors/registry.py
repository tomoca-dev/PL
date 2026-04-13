from app.connectors.base import BaseConnector


class GenericRESTConnector(BaseConnector):
    name = "generic_rest"
    label = "Generic REST API"
    category = "integration"
    status = "ready"


class ShopifyConnector(BaseConnector):
    name = "shopify"
    label = "Shopify"
    category = "commerce"
    status = "starter"


class QuickBooksConnector(BaseConnector):
    name = "quickbooks"
    label = "QuickBooks"
    category = "accounting"
    status = "starter"


class NetsuiteConnector(BaseConnector):
    name = "netsuite"
    label = "NetSuite"
    category = "erp"
    status = "starter"


class StripeConnector(BaseConnector):
    name = "stripe"
    label = "Stripe"
    category = "payments"
    status = "starter"




class GenericGraphQLConnector(BaseConnector):
    name = "generic_graphql"
    label = "Generic GraphQL API"
    category = "integration"
    status = "ready"


class ERPNextConnector(BaseConnector):
    name = "erpnext"
    label = "ERPNext"
    category = "erp"
    status = "integration-ready"


class OdooConnector(BaseConnector):
    name = "odoo"
    label = "Odoo"
    category = "erp"
    status = "integration-ready"


class WooCommerceConnector(BaseConnector):
    name = "woocommerce"
    label = "WooCommerce"
    category = "commerce"
    status = "integration-ready"


class SupabaseConnector(BaseConnector):
    name = "supabase"
    label = "Supabase"
    category = "database"
    status = "ready"


class CustomWebhookConnector(BaseConnector):
    name = "custom_webhook"
    label = "Custom Webhook"
    category = "integration"
    status = "ready"


class SFTPConnector(BaseConnector):
    name = "csv_sftp"
    label = "CSV / SFTP"
    category = "file-transfer"
    status = "starter"

class TelebirrConnector(BaseConnector):
    name = "telebirr"
    label = "telebirr"
    country = "Ethiopia"
    category = "payments"
    status = "integration-ready"
    notes = "Use Ethio telecom merchant credentials and official H5/API flow."


class ChapaConnector(BaseConnector):
    name = "chapa"
    label = "Chapa"
    country = "Ethiopia"
    category = "payments"
    status = "integration-ready"
    notes = "Good aggregator path for telebirr, CBEBirr, M-Pesa and cards."


class CBEBirrConnector(BaseConnector):
    name = "cbebirr"
    label = "CBE Birr"
    country = "Ethiopia"
    category = "payments"
    status = "starter"
    notes = "Usually integrated directly or through local gateways depending on merchant setup."


class SantimPayConnector(BaseConnector):
    name = "santimpay"
    label = "SantimPay"
    country = "Ethiopia"
    category = "payments"
    status = "integration-ready"


class ArifPayConnector(BaseConnector):
    name = "arifpay"
    label = "ArifPay"
    country = "Ethiopia"
    category = "payments"
    status = "integration-ready"


class MPesaEthiopiaConnector(BaseConnector):
    name = "mpesa_ethiopia"
    label = "M-PESA Ethiopia"
    country = "Ethiopia"
    category = "payments"
    status = "starter"


CONNECTOR_REGISTRY = {
    connector.name: connector
    for connector in [
        GenericRESTConnector(),
        GenericGraphQLConnector(),
        ERPNextConnector(),
        OdooConnector(),
        WooCommerceConnector(),
        SupabaseConnector(),
        CustomWebhookConnector(),
        SFTPConnector(),
        ShopifyConnector(),
        QuickBooksConnector(),
        NetsuiteConnector(),
        StripeConnector(),
        TelebirrConnector(),
        ChapaConnector(),
        CBEBirrConnector(),
        SantimPayConnector(),
        ArifPayConnector(),
        MPesaEthiopiaConnector(),
    ]
}
