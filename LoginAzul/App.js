import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  Image,
  Animated,
  Easing,
} from "react-native";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
} from "firebase/firestore";


// 🔹 Configuração Firebase
const firebaseConfig = {
  apiKey: "AIzaSyA-jel0Nt8D5HUU3FHwAUWSefvoW6u5QJo",
  authDomain: "loginfire-81a8b.firebaseapp.com",
  projectId: "loginfire-81a8b",
  storageBucket: "loginfire-81a8b.appspot.com",
  messagingSenderId: "516532168379",
  appId: "1:516532168379:web:d744e4cd21ab50e3b32b9e",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [usuariosCadastrados, setUsuariosCadastrados] = useState([]);
  const [loading, setLoading] = useState(true);

  const animacaoBarra = useRef(new Animated.Value(0)).current;

  // 🔹 Animação da barra de carregamento
  useEffect(() => {
    Animated.timing(animacaoBarra, {
      toValue: 1,
      duration: 3000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start(() => setLoading(false));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usuarioAtual) => {
      setUsuarioLogado(usuarioAtual);
      if (usuarioAtual) buscarUsuarios();
    });
    return () => unsubscribe();
  }, []);

  const cadastrar = async () => {
    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha todos os campos!");
      return;
    }
    try {
      const credencial = await createUserWithEmailAndPassword(auth, email, senha);
      const novoUsuario = credencial.user;

      await addDoc(collection(db, "usuarios"), {
        email: novoUsuario.email,
        uid: novoUsuario.uid,
      });

      Alert.alert("Sucesso", "Usuário cadastrado com sucesso!");
      setEmail("");
      setSenha("");
      buscarUsuarios();
    } catch (error) {
      Alert.alert("Erro no cadastro", error.message);
    }
  };

  const login = async () => {
    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha todos os campos!");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      Alert.alert("Login realizado!", "Bem-vindo de volta.");
      setEmail("");
      setSenha("");
      buscarUsuarios();
    } catch (error) {
      Alert.alert("Erro no login", error.message);
    }
  };

  const sair = async () => {
    try {
      await signOut(auth);
      Alert.alert("Você saiu da conta.");
      setUsuariosCadastrados([]);
    } catch (error) {
      Alert.alert("Erro ao sair", error.message);
    }
  };

  const buscarUsuarios = async () => {
    try {
      const snapshot = await getDocs(collection(db, "usuarios"));
      const lista = snapshot.docs.map((doc) => doc.data().email);
      setUsuariosCadastrados(lista);
    } catch (error) {
      Alert.alert("Erro ao buscar usuários", error.message);
    }
  };

  // 🔹 Tela de carregamento com apenas a barra
  if (loading) {
    const larguraAnimada = animacaoBarra.interpolate({
      inputRange: [0, 1],
      outputRange: ["0%", "100%"],
    });

    return (
      <View style={estilos.telaCarregamento}>
        <Text style={estilos.textoCarregamento}>Carregando...</Text>
        <View style={estilos.barraFundo}>
          <Animated.View style={[estilos.barraProgresso, { width: larguraAnimada }]} />
        </View>
      </View>
    );
  }

  // 🔹 Tela principal
  return (
    <View style={estilos.container}>
      <View style={estilos.circuloLogo}>
        <Image
          source={require("./logo.png")}
          style={estilos.logo}
          resizeMode="contain"
        />
      </View>

      <Text style={estilos.titulo}>Login Azul</Text>

      {usuarioLogado ? (
        <>
          <Text style={estilos.usuario}>Logado como: {usuarioLogado.email}</Text>

          <TouchableOpacity style={estilos.botaoSair} onPress={sair}>
            <Text style={estilos.textoBotao}>Sair</Text>
          </TouchableOpacity>

        </>
      ) : (
        <>
          <TextInput
            style={estilos.input}
            placeholder="Digite seu e-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor="#aaa"
          />
          <TextInput
            style={estilos.input}
            placeholder="Digite sua senha"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            placeholderTextColor="#aaa"
          />

          <TouchableOpacity style={estilos.botaoCadastro} onPress={cadastrar}>
            <Text style={estilos.textoBotao}>Cadastrar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={estilos.botaoLogin} onPress={login}>
            <Text style={estilos.textoBotao}>Login</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#001F54",
  },
  circuloLogo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  logo: {
    width: 90,
    height: 90,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
    color: "#CDE8FF",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#80C1FF",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#EAF4FF",
    color: "#000",
  },
  botaoCadastro: {
    backgroundColor: "#005BBB",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  botaoLogin: {
    backgroundColor: "#007BFF",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  botaoSair: {
    backgroundColor: "#003B73",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 20,
  },
  textoBotao: {
    color: "#fff",
    fontWeight: "bold",
  },
  usuario: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#CDE8FF",
  },
  usuarioLista: {
    fontSize: 16,
    paddingVertical: 3,
    color: "#EAF4FF",
  },
  telaCarregamento: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#001F54",
  },
  textoCarregamento: {
    fontSize: 22,
    color: "#FFFFFF",
    marginBottom: 30,
    fontWeight: "bold",
  },
  barraFundo: {
    width: 300,
    height: 10,
    backgroundColor: "#003B73",
    borderRadius: 5,
    overflow: "hidden",
  },
  barraProgresso: {
    height: "100%",
    backgroundColor: "#00AEEF",
  },
});
