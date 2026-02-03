import nacl from "tweetnacl";
import naclUtil from "tweetnacl-util";

export function createIdentity() {
  const keypair = nacl.box.keyPair();

  return {
    publicKey: naclUtil.encodeBase64(keypair.publicKey),
    secretKey: naclUtil.encodeBase64(keypair.secretKey),
  };
}
