import { Head, Html, pixelBasedPreset, Tailwind, Body, Container, Preview, Section, Heading, Hr, Text, Button } from "react-email";

interface ResetPasswordProps {
  username: string,
  url: string
}

export default function ResetPassword({ username, url }: ResetPasswordProps) {
  return (
    <>
      <Html>
        <Tailwind config={{ presets: [pixelBasedPreset] }}>
          <Head />
          <Preview>Verify your vbanking account</Preview>
          <Body>
            <Container className="mx-auto p-30 max-w-[500px] rounded-md bg-[#ffffff]">
              <Section>
                <Heading className="text-center text-[#111827]">Vbanking</Heading>
                <Hr />
                <Heading as="h2">Reset your password</Heading>
                <Text>Hello, {username}</Text>
                <Text> We received a request to reset the password associated with your VBanking account.</Text>
                <Text>Click the button below to choose a new password.</Text>
                <Section className="flex justify-center items-center">
                  <Button href={url} >Reset my password</Button>
                </Section>
                <Text>If the button doesn't work, copy and paste this link into your browser:</Text>
                <Text className="text-wrap">{url}</Text>
                <Hr />
                <Text className="italic font-mono"> If you did not initiate this request, you can safely ignore this email and your password will remain unchanged</Text>
              </Section>
            </Container>
          </Body>
        </Tailwind>
      </Html>
    </>
  )
}
