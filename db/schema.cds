using {
    cuid,
    temporal,
    Currency,
    managed
} from '@sap/cds/common';

namespace com.manoj;

entity Customer : managed {
    key ID          : String;
        name        : String(40);
        type        : String(20);
        emailid     : String(100);
        contactno   : String(32);
        address     : String(20);
        companyName : String(80);
}
