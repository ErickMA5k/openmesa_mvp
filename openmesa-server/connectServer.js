const oracledb = require ('oracledb');
async function runApp()
{
//Chave e conexão do sistema a database
connection = await oracledb.getConnection({user: "admin", password:"Buchada7!7!@", connectString:"(description= (retry_count=20)(retry_delay=3)(address=(protocol=tcps)(port=1522)(host=adb.sa-saopaulo-1.oraclecloud.com))(connect_data=(service_name=g367e5a1ef68412_openmesadb_medium.adb.oraclecloud.com))(security=(ssl_server_dn_match=yes)))"}) ;






}