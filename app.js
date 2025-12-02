const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2/promise'); // Utilise mysql2/promise pour les promesses

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use(express.json());

// Configuration de la connexion à la base de données
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'server_film'
};

let connection;

async function connectToDatabase() {
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connecté à la base de données MySQL !');
    } catch (error) {
        console.error('Erreur de connexion à la base de données :', error);
        process.exit(1);
    }
}

connectToDatabase();



app.listen(3000, () => {
    console.log('Serveur démarré sur le port 3000');
});
app.get('/clients', async (req, res) => {
    try {
        const [rows] = await connection.query('SELECT * FROM clients');
        res.json(rows);
    } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs :', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.get('/films', async (req, res) => {
    try {
        const [rows] = await connection.query('SELECT * FROM film');
        res.json(rows);
    }
    catch (error) {
        console.log("Erreur lors de la récupération des films:", error);
        res.status(500).json({ error: 'Erreur serveur' });
    }

});

app.get('/client/:id', async (req, res) => {
    const {id} = req.params;

    try {
        const result = await connection.query('SELECT * FROM clients WHERE id = ?', [id]);
        if (result === []) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json(result[0]);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.get('/film/:id', async (req, res) => {
    const {id} = req.params;

    try {
        const result = await connection.query('SELECT * FROM film WHERE id = ?', [id]);
        if (result === []) {
            return res.status(404).json({ message: 'Film introuvable' });
        }
        res.json(result[0]);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.post('/ajout_film', async (req, res) => {
    try {
        const { Titre, Image, Dossier } = req.body;

        // Vérification des champs
        if (!Titre || !Image || !Dossier) {
            return res.status(400).json({ error: "Titre, Image et Dossier sont requis." });
        }

        const sql = 'INSERT INTO film (Titre, Image, Dossier) VALUES (?, ?, ?)';

        const [result] = await connection.query(sql, [Titre, Image, Dossier]);

        res.json({
            id: result.insertId,
            Titre,
            Image,
            Dossier
        });

    } catch (err) {
        console.error("Erreur lors de l'insertion :", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


app.post('/ajout_clients', async (req, res) => {
    try  {
        const { Nom, Prenom, Mail, MDP } = req.body;

        if (!Nom || !Prenom || !Mail || !MDP) {
            return res.status(400).json({ error: "Titre, Image et Dossier sont requis." });
        }

        const sql = 'INSERT INTO clients (Nom, Prenom, Mail, MDP) VALUES (?, ?, ?, ?)';
        const [result] = await connection.query(sql, [Nom, Prenom, Mail, MDP]);

        res.json({
            id: result.insertId,
            Nom,
            Prenom,
            Mail,
            MDP
        });

    }
    catch (error) {
        console.error("Erreur lors de l'insertion :", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
})

app.delete('/suppr_film/:id', async (req, res) => {
    const {id} = req.params;

    try {
        const result = await connection.query('DELETE FROM film WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Film introuvable' });
        }

        res.json({ message: 'Film  supprimé'})
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.delete('/suppr_client/:id', async (req, res) => {
    const {id} = req.params;

    try {
        const result = await connection.query('DELETE FROM clients WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json({ message: 'Utilisateur  supprimé'})
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.put('/client_modif/:id', async (req, res) => {
    const {id} = req.params;
    const {Nom, Prenom, Mail, MDP} = req.body;

    if (!Nom || !Prenom || !Mail || !MDP ) {
        return res.status(400).json({ error: "Tous les champs (nom, email, telephone) sont requis." });
    }

    try {
        // Mettre à jour les informations du client
        const [result] = await connection.query(
            'UPDATE clients SET Nom = ?, Prenom = ?, Mail = ?, MDP = ? WHERE id = ?',
            [Nom, Prenom, Mail, MDP, id]
        );

        // Vérifiez si un enregistrement a été mis à jour
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Client introuvable' });
        }

        // Renvoyer un message de succès
        res.json({ message: 'Client mis à jour avec succès' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/film_modif/:id', async (req, res) => {
    const {id} = req.params;
    const {Titre, Image, Dossier} = req.body;
    if (!Titre || !Image || !Dossier ) {
        return res.status(400).json({ error: "Tous les champs sont requis." });
    }

    try {
        // Mettre à jour les informations du client
        const [result] = await connection.query(
            'UPDATE film SET Titre = ?, Image = ?, Dossier = ? WHERE id = ?',
            [Titre, Image, Dossier, id]
        );

        // Vérifiez si un enregistrement a été mis à jour
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Film introuvable' });
        }

        // Renvoyer un message de succès
        res.json({ message: 'Film mis à jour avec succès' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});