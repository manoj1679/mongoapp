const cds = require ('@sap/cds');
var { MongoClient, ObjectId } = require ('mongodb');
const dotenv = require( 'dotenv');
dotenv.config();


const uri = process.env.HOST_URL;
//  'mongodb+srv://manojmaheswari_db_user:Aarav786=@cluster0.vcbiiil.mongodb.net/?appName=Cluster0';
const client = new MongoClient (uri);
const db_name = 'Mayra';

async function _createCustomer (req) {
  await client.connect ();
  var db = await client.db (db_name);
  var customer = await db.collection ('customer');
  const results = await customer.insertOne (req.data);
  if (results.insertedId) {
    req.data.ID = results.insertedId;
    return req.data;
  }
}

async function _readCustomer (req) {
  await client.connect ();
  var db = await client.db (db_name);
  var customer = await db.collection ('customer');
  var filter, results, limit, offset;

  if (req.query.SELECT.one) {
    let sId = req.query.SELECT.from.ref[0].where[2].val;
    filter = { _id: new ObjectId(sId) };
  }

  if (req.query.SELECT.limit) {
    limit = req.query.SELECT.limit.rows.val;
//    if (req.query.SELECT.limit.offset) {
//      offset = req.query.SELECT.limit.offset.val;
//    } else {
//      offset = 0;
//    }
    offset = req.query.SELECT.limit.offset?.val ?? 0;
  } else {
    limit = 1000;
    offset = 0;
  }

  results = await customer.find (filter).limit (offset + limit).toArray ();
  // if (filter){ 
  //   let newResults = results.map((value) => { value.ID = value._id;
  //                                             return value;  });
    
  //   return (req.data = newResults.slice (offset))}
  // else {
  return (req.data = results.slice (offset).map (value => {
    value.ID = value._id;
    return value;
  }))
//  };

  //return (req.data = results.slice (offset));
}

async function _getCustomerByCountry (req) {
  await client.connect ();
  var db = await client.db (db_name);
  var customer = await db.collection ('customer');
  results = await customer.aggregate([{ $match:{ type : "C"}},
  {$group : { _id : "$companyName", count :{ $sum : 1}}},
  {$sort : {count : -1}}
  ]);
  return (req.data = results.toArray ()) }


async function _updateCustomer (req) {
  await client.connect ();
  var db = await client.db (db_name);
  var customer = await db.collection ('customer');
  var data = req.data;
  var sId = new ObjectId( data.ID);
  delete data.id;
  
  results = await customer.updateOne( {_id :sId}, {$set :data});
  if (results.modifiedCount === 1 ){
    delete data._id;
    data.ID = sId;
    return data;
  }
  else { return results.result}
  
}  

async function _deleteCustomer (req) {
  await client.connect ();
  var db = await client.db (db_name);
  var customer = await db.collection ('customer');
  var data = req.data;
  var sId = new ObjectId( data.ID);
  delete data.id;
  
  results = await customer.deleteOne( {_id :sId});
   return results.result;
  
}  



module.exports = cds.service.impl (function () {
  const {Customer} = this.entities;
  this.on ('CREATE', Customer, _createCustomer);
  this.on ('READ', Customer, _readCustomer);
  this.on ('getCustomerByCountry',_getCustomerByCountry);
  this.on("DELETE", Customer, _deleteCustomer);
  this.on("UPDATE", Customer, _updateCustomer);
});
