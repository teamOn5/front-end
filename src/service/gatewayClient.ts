import { gatewayOrigin } from "@/config/apiuri";
import { createFetchClient } from "@/lib/fetchClients";

/**
 * 서버에서 게이트웨이로 바로 부르는 클라이언트 (API_MODE=api 일 때 각 서비스의 *Api.ts 가 쓴다)
 * 주소: .env 의 GATEWAY_ORIGIN (비우면 운영 ALB)
 */
export const gatewayClient = createFetchClient(gatewayOrigin());
