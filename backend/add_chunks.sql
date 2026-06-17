INSERT INTO chunks (document_id, position, content, metadata) VALUES
('808d096e-87ca-4148-ac8e-4ec63af75376', 1, 'CrashLoopBackOff Error: The CrashLoopBackOff status indicates your container is crashing repeatedly. Check logs with: kubectl logs <pod> --previous', '{"type":"troubleshooting"}'::jsonb),
('808d096e-87ca-4148-ac8e-4ec63af75376', 2, 'Common causes: application error, missing dependencies, configuration issue. Verify environment variables are set.', '{"type":"troubleshooting"}'::jsonb),
('808d096e-87ca-4148-ac8e-4ec63af75376', 3, 'Solutions: Check container health probes, verify volume mounts, update image version, check logs for errors.', '{"type":"solutions"}'::jsonb);
