import { Head, Html, pixelBasedPreset, Preview, Tailwind, Body, Container, Section, Heading, Hr, Text, Button } from "react-email"

interface emailProps {
  username: string,
  url: string
}

export default function VerifyEmail({ username, url }: emailProps) {
  return (
    <Html lang="en">
      <Tailwind config={{ presets: [pixelBasedPreset] }}>
        <Head />
        <Preview>Verify your vbanking account</Preview>
        <Body className="bg-[#f4f4f5] font-mono py-30">
          <Container className="mx-auto p-30 max-w-[500px] rounded-md bg-[#ffffff]">
            <Section>
              <Heading className="text-center text-[#111827]">Vbanking</Heading>
              <Hr />
              <Heading as="h2">Verify your email address</Heading>
              <Text>Hello, {username}</Text>
              <Text>Thank you for registering with VBanking. Before you can start using your account, we need you to verify your email address.</Text>
              <Section className="flex justify-center items-center">
                <Button>Verify account</Button>
              </Section>
              <Text>If the button doesn't work, copy and paste this link into your browser:</Text>
              <Text className="text-wrap">{url}</Text>
              <Hr />
              <Text> If you didn't create a VBanking account, you can safely ignore this email.</Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
