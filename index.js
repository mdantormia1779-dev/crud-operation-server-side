require("dotenv").config();

console.log("USER:", process.env.DB_USER);
console.log("PASS:", process.env.DB_PASS);
const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");

const express = require("express");
const app = express();
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-yhdduvq-shard-00-00.shs9z7p.mongodb.net:27017,ac-yhdduvq-shard-00-01.shs9z7p.mongodb.net:27017,ac-yhdduvq-shard-00-02.shs9z7p.mongodb.net:27017/?ssl=true&replicaSet=atlas-o9tqo8-shard-0&authSource=admin&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("simple crud server is running");
});

app.listen(port, () => {
  console.log(`listen on the port ${port}`);
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const db = client.db("simpleCrud");
    const userCollection = db.collection("user");

    app.get("/user", async (req, res) => {
      const cursor = userCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/user/:id", async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const user = await userCollection.findOne(query);

      console.log("user id", id);
      res.send(user);
    });

    app.post("/user", async (req, res) => {
      const newUser = req.body;
      const result = await userCollection.insertOne(newUser);
      res.send(result);
    });

    app.patch("/user/:id", async (req, res) => {
      const id = req.params.id;
      const filter = {
        _id: new ObjectId(id),
      };
      const modiFiedUser = req.body;
      const updateDocument = {
        $set: {
          name: modiFiedUser.name,
          roll: modiFiedUser.roll,
          gmail: modiFiedUser.gmail,
        },
      };
      const result = await userCollection.updateOne(filter, updateDocument);
      res.send(result);
    });

    app.delete("/user/:id", async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const user = await userCollection.deleteOne(query);

      console.log("user id", id);
      res.send(user);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);
