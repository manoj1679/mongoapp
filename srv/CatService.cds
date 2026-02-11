using {com.manoj as my} from '../db/schema';

@odata
service CatalogService {
  entity Books {
    key ID     : Integer;
        title  : String;
        author : String;
  }

  entity Customer as projection on my.Customer;

  action getCustomerByCountry() returns array of {
    _id   : String;
    count : Integer;
  }
}
